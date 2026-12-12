"""Exercise the real Git hooks and Gitleaks in disposable repositories."""

import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest


PROJECT = Path(__file__).resolve().parents[2]
TOKEN = "gh" + "p_" + "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8"


class SecretHooks(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory(prefix="ronc-hooks-")
        self.addCleanup(self.directory.cleanup)
        self.repo = Path(self.directory.name)
        self.git("init", "--quiet")
        self.git("config", "user.name", "Hook test")
        self.git("config", "user.email", "hook-test@example.invalid")
        self.git("config", "core.hooksPath", ".githooks")
        self.assertTrue((PROJECT / ".githooks/pre-commit").is_file(), "Commit hook is not installed yet")
        shutil.copytree(PROJECT / ".githooks", self.repo / ".githooks")
        (self.repo / "scripts").mkdir()
        shutil.copy(PROJECT / "scripts/scanSecrets.sh", self.repo / "scripts")
        (self.repo / ".tools").mkdir()
        (self.repo / ".tools/gitleaks").symlink_to(PROJECT / ".tools/gitleaks")

    def git(self, *arguments):
        return subprocess.run(
            ["git", *arguments], cwd=self.repo, text=True, capture_output=True,
            env={**os.environ, "GIT_CONFIG_NOSYSTEM": "1"},
        )

    def stage(self, content):
        (self.repo / "example.txt").write_text(content)
        self.assertEqual(self.git("add", "example.txt").returncode, 0)

    def test_clean_commit_and_push_pass(self):
        self.stage("Ordinary project notes.\n")
        self.assertEqual(self.git("commit", "-qm", "Clean example").returncode, 0)
        result = subprocess.run(
            [str(self.repo / ".githooks/pre-push")], cwd=self.repo,
            text=True, capture_output=True, input="",
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_secret_blocks_commit_and_is_redacted(self):
        self.stage("token=" + TOKEN + "\n")
        result = self.git("commit", "-qm", "Synthetic secret")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("leaks found", result.stderr)
        self.assertNotIn(TOKEN, result.stdout + result.stderr)
        self.assertNotEqual(self.git("rev-parse", "--verify", "HEAD").returncode, 0)

    def test_unstaged_secret_does_not_block_clean_staged_content(self):
        self.stage("Clean staged version.\n")
        (self.repo / "example.txt").write_text("token=" + TOKEN + "\n")
        result = self.git("commit", "-qm", "Only staged content")
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_missing_scanner_blocks_commit(self):
        (self.repo / ".tools/gitleaks").unlink()
        self.stage("Clean content.\n")
        result = self.git("commit", "-qm", "Missing scanner")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("hooks:install", result.stderr)

    def test_scanner_error_blocks_commit(self):
        scanner = self.repo / ".tools/gitleaks"
        scanner.unlink()
        scanner.write_text("#!/bin/sh\nexit 7\n")
        scanner.chmod(0o755)
        self.stage("Clean content.\n")
        result = self.git("commit", "-qm", "Scanner error")
        self.assertNotEqual(result.returncode, 0)
        self.assertNotEqual(self.git("rev-parse", "--verify", "HEAD").returncode, 0)

    def test_installer_preserves_existing_custom_hooks(self):
        self.git("config", "core.hooksPath", "existing-hooks")
        result = subprocess.run(
            ["sh", str(PROJECT / "scripts/installGitHooks.sh"), "--hooks-only"],
            cwd=self.repo, text=True, capture_output=True,
            env={**os.environ, "CI": ""},
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.git("config", "--get", "core.hooksPath").stdout.strip(), "existing-hooks")
        explicit = subprocess.run(
            ["sh", str(PROJECT / "scripts/installGitHooks.sh")],
            cwd=self.repo, text=True, capture_output=True,
            env={**os.environ, "CI": ""},
        )
        self.assertNotEqual(explicit.returncode, 0)

    def test_installer_preserves_other_active_hooks(self):
        self.git("config", "--unset", "core.hooksPath")
        hook = self.repo / ".git/hooks/commit-msg"
        hook.write_text("#!/bin/sh\nexit 0\n")
        hook.chmod(0o755)
        result = subprocess.run(
            ["sh", str(PROJECT / "scripts/installGitHooks.sh"), "--hooks-only"],
            cwd=self.repo, text=True, capture_output=True,
            env={**os.environ, "CI": ""},
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("commit-msg", result.stderr)
        self.assertNotEqual(self.git("config", "--get", "core.hooksPath").returncode, 0)

    def push(self, revision):
        remote = self.repo / "remote.git"
        subprocess.run(["git", "init", "--bare", "--quiet", str(remote)], check=True)
        return self.git("push", str(remote), revision + ":refs/heads/review")

    def commit_fixture(self, content, message):
        self.stage(content)
        result = self.git("-c", "core.hooksPath=/dev/null", "commit", "-qm", message)
        self.assertEqual(result.returncode, 0, result.stderr)
        return self.git("rev-parse", "HEAD").stdout.strip()

    def test_push_blocks_unreferenced_commit(self):
        clean = self.commit_fixture("Clean base.\n", "Base")
        secret = self.commit_fixture("token=" + TOKEN + "\n", "Synthetic secret")
        self.assertEqual(self.git("reset", "--hard", clean).returncode, 0)
        result = self.push(secret)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("leaks found", result.stderr)
        self.assertNotIn(TOKEN, result.stdout + result.stderr)

    def test_push_blocks_secret_created_in_merge_then_deleted(self):
        self.commit_fixture("Base.\n", "Base")
        base_branch = self.git("branch", "--show-current").stdout.strip()
        self.git("checkout", "-qb", "side")
        self.commit_fixture("Side version.\n", "Side")
        self.git("checkout", base_branch)
        self.commit_fixture("Main version.\n", "Main")
        result = self.git("merge", "--no-commit", "side")
        self.assertNotEqual(result.returncode, 0)
        self.commit_fixture("token=" + TOKEN + "\n", "Resolve merge with synthetic secret")
        parents = self.git("rev-list", "--parents", "-n", "1", "HEAD").stdout.split()
        self.assertEqual(len(parents), 3)
        self.commit_fixture("Secret removed.\n", "Remove secret")
        result = self.push("HEAD")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("leaks found", result.stderr)
        self.assertNotIn(TOKEN, result.stdout + result.stderr)

    def test_push_blocks_secret_even_after_it_was_deleted(self):
        self.stage("token=" + TOKEN + "\n")
        result = self.git("-c", "core.hooksPath=/dev/null", "commit", "-qm", "Bypass fixture")
        self.assertEqual(result.returncode, 0)
        self.stage("Secret removed from latest version.\n")
        self.assertEqual(self.git("commit", "-qm", "Remove fixture").returncode, 0)
        remote = self.repo / "remote.git"
        subprocess.run(["git", "init", "--bare", "--quiet", str(remote)], check=True)
        result = self.git("push", str(remote), "HEAD:refs/heads/review")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("leaks found", result.stderr)
        self.assertNotIn(TOKEN, result.stdout + result.stderr)


if __name__ == "__main__":
    unittest.main()
