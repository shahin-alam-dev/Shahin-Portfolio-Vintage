import type { ExperienceItem } from '#lib/types.js';

export const EXPERIENCE: ExperienceItem[] = [
	{
		id: 'sm-technology',
		outpostLabel: 'OUTPOST I // PREVIOUS',
		numeral: 'I',
		dates: 'Sep 2024 — Dec 2025',
		duration: '1 yr 4 mos',
		role: 'Full Stack Developer',
		sub: 'Full-time • Full-Stack & Back-End Web Development',
		company: 'SM Technology',
		location: 'Dhaka, Bangladesh • On-site',
		stamp: 'PAST ROLE',
		isCurrent: false,
		bullets: [
			'Delivered full-stack web applications and robust back-end APIs for production client projects.',
			'Engineered responsive user interfaces with React, Next.js, TypeScript, and Tailwind CSS.',
			'Built modular REST services, authentication flows, and database layers using Node.js, Express.js, and MongoDB.'
		],
		stack: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'Firebase']
	},
	{
		id: 'techzu',
		outpostLabel: 'OUTPOST II // CURRENT',
		numeral: 'II',
		dates: 'Jan 2026 — Present',
		duration: '1 yr 1 mo',
		role: 'Software Engineer',
		sub: 'Full-time • Enterprise ERP & Client-Facing Engineering',
		company: 'Techzu',
		location: 'Singapore • Remote',
		stamp: 'CURRENT ROLE',
		isCurrent: true,
		bullets: [
			'Working end-to-end on an enterprise ERP project remotely with the Singapore engineering team.',
			'Meeting directly with clients to gather requirements, understand business workflows, and solve real operational problems.',
			'Implementing clean, reliable full-stack features on time using TypeScript, Svelte/React, NestJS, PostgreSQL, Prisma, Docker, and Coolify.'
		],
		stack: ['TypeScript', 'React', 'Svelte', 'NestJS', 'PostgreSQL', 'Prisma', 'Docker', 'Coolify']
	}
];
