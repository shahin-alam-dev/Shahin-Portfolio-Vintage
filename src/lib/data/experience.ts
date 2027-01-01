import type { ExperienceItem } from '#lib/types.js';

export const EXPERIENCE: ExperienceItem[] = [
	{
		id: 'jr',
		dates: '2022 — 2023',
		role: 'Junior Web Developer',
		sub: 'Dhaka, BD',
		company: 'Early Career • Dhaka, BD',
		stamp: 'PAST ROLE',
		bullets: [
			'Built responsive React interfaces using Tailwind CSS and modern ES6+ JavaScript.',
			'Integrated REST API endpoints and crafted reusable form, table, and navigation components.',
			'Collaborated via Git/GitHub pull requests to maintain consistent code quality.'
		],
		stack: ['JavaScript', 'React.js', 'Tailwind CSS', 'HTML5/CSS3', 'Git']
	},
	{
		id: 'fs',
		dates: '2023 — 2024',
		role: 'Full-Stack Developer',
		sub: 'Web & Cloud Systems',
		company: 'Web & Cloud Systems • Dhaka, BD',
		stamp: 'PAST ROLE',
		bullets: [
			'Delivered full-stack MEARN applications including MediShine, ShinerLux, and Shinefix.',
			'Implemented Firebase authentication, JWT authorization, and Stripe webhook billing.',
			'Modeled MongoDB schemas and optimized API payloads for crisp mobile performance.'
		],
		stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Firebase', 'Stripe']
	},
	{
		id: 'se2',
		dates: '2024 — PRESENT',
		role: 'Software Engineer II',
		sub: 'Enterprise Systems',
		company: 'Enterprise Systems • Dhaka, BD',
		stamp: 'CURRENT ROLE',
		bullets: [
			'Architecting scalable MEARN modules and clean RESTful services for enterprise workflows.',
			'Driving TypeScript adoption, frontend performance tuning, and shared UI standards.',
			'Optimizing MongoDB aggregation pipelines and mentoring teammates via code reviews.'
		],
		stack: ['React.js', 'Next.js', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB']
	}
];
