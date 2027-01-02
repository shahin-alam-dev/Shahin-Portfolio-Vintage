import type { ProjectItem } from '#lib/types.js';

export const PROJECTS: ProjectItem[] = [
	{
		id: 'medishine',
		title: 'MediShine',
		subtitle: 'Multi-Vendor E-commerce Website',
		url: 'medishine-4cd26.web.app',
		caption: 'Fig. 3.1 — MediShine Multi-Vendor Pharmacy Interface',
		role: 'FULL-STACK',
		year: '2024',
		stackLabel: 'MERN + STRIPE',
		liveUrl: 'https://medishine-4cd26.web.app',
		githubUrl: 'https://github.com/shahinexy/MediShien-Client',
		serverGithubUrl: 'https://github.com/shahinexy/MediShine-Server',
		image: '/projects/medishine.jpg',
		tools: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Stripe', 'Tailwind CSS'],
		desc: 'A multi-vendor pharmacy e-commerce platform for purchasing medicines, submitting inquiries, and accessing expert healthcare advice.',
		highlights: [
			{
				title: 'Stripe Payments & PDF Invoices',
				detail: 'Checkout via Stripe with downloadable PDF invoices and payment history.'
			},
			{
				title: 'Seller Dashboard & Ads',
				detail: 'Manage product listings, request ads, and review sales statistics.'
			},
			{
				title: 'Admin Roles & Reports',
				detail: 'Control user roles, payment statuses, and downloadable sales reports.'
			}
		],
		arch: {
			nodes: ['React + Query', 'Express.js API', 'Firebase / Stripe', 'MongoDB'],
			metrics: [
				{ label: 'ROLE TIERS', value: '3 Portals' },
				{ label: 'PAYMENTS', value: 'Stripe + PDF' },
				{ label: 'STACK', value: 'MERN' }
			],
			decisions: [
				'Built isolated role views for admins, sellers, and customers backed by protected Express.js routes.',
				'Integrated Stripe checkout paired with downloadable PDF invoices and complete payment history.',
				'Used TanStack Query for responsive data caching across inventory, ad requests, and sales statistics.'
			]
		}
	},
	{
		id: 'shinefix',
		title: 'ShineFix',
		subtitle: 'Home Repair Service',
		url: 'shinefix-a-10.web.app',
		caption: 'Fig. 3.2 — ShineFix Service Booking & Provider Interface',
		role: 'FULL-STACK',
		year: '2024',
		stackLabel: 'MERN + NEXTUI',
		liveUrl: 'https://shinefix-a-10.web.app/',
		githubUrl: 'https://github.com/shahinexy/ShineFix-Client',
		serverGithubUrl: 'https://github.com/shahinexy/ShineFix-Server',
		image: '/projects/shinefix.jpg',
		tools: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Firebase', 'NextUI'],
		desc: 'A service-sharing app connecting homeowners with trusted repair professionals for quick discovery, booking, and job tracking.',
		highlights: [
			{
				title: 'Provider Service Listings',
				detail: 'Publish and showcase home repair services with clear details.'
			},
			{
				title: 'Post & Status Management',
				detail: 'Edit or delete service posts and toggle active working status.'
			},
			{
				title: 'Booking List & Tracking',
				detail: 'Book vetted providers and monitor booking lists and job status.'
			}
		],
		arch: {
			nodes: ['React + NextUI', 'Express.js API', 'Firebase + Mail', 'MongoDB'],
			metrics: [
				{ label: 'AUTH LAYER', value: 'Firebase Auth' },
				{ label: 'NOTIFICATIONS', value: 'Nodemailer' },
				{ label: 'STACK', value: 'MERN' }
			],
			decisions: [
				'Combined React Router and Firebase Auth to keep provider management and booking routes protected.',
				'Used Axios with TanStack Query for smooth CRUD updates on service posts and working status.',
				'Added Nodemailer support alongside NextUI components for accessible, responsive booking flows.'
			]
		}
	},
	{
		id: 'shineart',
		title: 'ShineArt',
		subtitle: 'Art & Craft Store',
		url: 'sinerart-a-10.web.app',
		caption: 'Fig. 3.3 — ShineArt Handmade Jute & Wood Craft Store',
		role: 'FULL-STACK',
		year: '2024',
		stackLabel: 'MERN + DAISYUI',
		liveUrl: 'https://sinerart-a-10.web.app/',
		githubUrl: 'https://github.com/shahinexy/ShinArt-Client',
		serverGithubUrl: 'https://github.com/shahinexy/ShinArt-Server',
		image: '/projects/shineart.jpg',
		tools: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Firebase', 'DaisyUI'],
		desc: 'An eco-friendly art and craft marketplace showcasing handmade jute and wooden decor, furniture, and accessories by artisans.',
		highlights: [
			{
				title: 'Artisan Marketplace',
				detail: 'Connects skilled artisans directly with handmade craft buyers.'
			},
			{
				title: 'Craft Inventory CRUD',
				detail: 'Add, update, and remove art and craft listings effortlessly.'
			},
			{
				title: 'Customization Filters',
				detail: 'Filter handmade items based on artisan customization options.'
			}
		],
		arch: {
			nodes: ['React + DaisyUI', 'Express.js API', 'Firebase Auth', 'MongoDB'],
			metrics: [
				{ label: 'CATEGORY', value: 'Jute & Wood' },
				{ label: 'UI KIT', value: 'DaisyUI' },
				{ label: 'STACK', value: 'MERN' }
			],
			decisions: [
				'Structured Express.js + MongoDB endpoints to support full artisan CRUD for handmade listings.',
				'Added customization-based filtering so buyers can quickly narrow down crafted items.',
				'Built consistent, responsive storefront views using Tailwind CSS and DaisyUI.'
			]
		}
	},
	{
		id: 'shinerlux',
		title: 'ShinerLux',
		subtitle: 'Real Estate Website',
		url: 'ph-assignment-9-5c9a4.web.app',
		caption: 'Fig. 3.4 — ShinerLux Property Discovery & Profile View',
		role: 'FRONTEND',
		year: '2024',
		stackLabel: 'REACT + FIREBASE',
		liveUrl: 'https://ph-assignment-9-5c9a4.web.app/',
		githubUrl: 'https://github.com/shahinexy/ShinerLux',
		image: '/projects/shinerlux.jpg',
		tools: ['React.js', 'React Router', 'Firebase', 'Tailwind CSS', 'DaisyUI', 'HTML5'],
		desc: 'A real estate exploration platform backed by Firebase Authentication with secure sign-in flows and customizable user profiles.',
		highlights: [
			{
				title: 'Luxury Property Showcase',
				detail: 'High-resolution visuals and detailed descriptions for each listing.'
			},
			{
				title: 'Profile Management',
				detail: 'Update display name, account status, and profile imagery anytime.'
			},
			{
				title: 'Protected Route Access',
				detail: 'Firebase Auth guards restrict private views to signed-in users.'
			}
		],
		arch: {
			nodes: ['React + Router', 'DaisyUI Views', 'Protected Guards', 'Firebase Auth'],
			metrics: [
				{ label: 'AUTH LAYER', value: 'Firebase' },
				{ label: 'UI KIT', value: 'DaisyUI' },
				{ label: 'SCOPE', value: 'Frontend' }
			],
			decisions: [
				'Enforced route-level protection with Firebase Authentication before exposing full property details.',
				'Designed profile editing flows supporting live display name, status, and photo updates.',
				'Styled reusable property cards and layouts with Tailwind CSS and DaisyUI.'
			]
		}
	}
];
