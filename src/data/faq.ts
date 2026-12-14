import { business } from './business';

export const questions = [
  {
    question: 'Can I get a free quote?',
    answer:
      'Yes, we offer free quotes. We visit to see the job and give you a price at no charge. Get in touch to arrange a visit.',
  },
  {
    question: 'What areas do you cover?',
    answer: `We are based in Cambridge and generally work within approximately ${business.serviceRadiusMiles} miles. Contact us to confirm your location.`,
  },
  {
    question: 'What type of work do you undertake?',
    answer:
      'General building, plastering, flooring, tiling, painting and decorating, and exterior improvements. We work on residential and commercial properties.',
  },
  {
    question: 'How do I request a quote?',
    answer:
      'Contact us with a description of the work, the location and any relevant photographs. We can then discuss your requirements and availability.',
  },
  {
    question: 'Do you work on commercial properties?',
    answer:
      'Yes. Contact us to discuss your commercial premises and the improvements you have in mind.',
  },
  {
    question: 'Can I see examples of your work?',
    answer:
      'Visit our portfolio or our social profiles. You can also ask us about examples relevant to your project.',
  },
] as const;
