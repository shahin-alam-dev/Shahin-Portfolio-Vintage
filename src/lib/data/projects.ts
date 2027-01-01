import type { ProjectItem } from '#lib/types.js';

export const PROJECTS: ProjectItem[] = [
	{
		id: 'medishine',
		title: 'MediShine',
		subtitle: 'Multi-Vendor Healthcare E-commerce',
		url: 'medishine.app',
		caption: 'Fig. 3.1 — MediShine Multi-Vendor Pharmacy Interface',
		role: 'FULL-STACK',
		year: '2025',
		stackLabel: 'MEARN + STRIPE',
		liveUrl: '#',
		githubUrl: '#',
		desc: 'A unified healthcare marketplace connecting independent medical vendors, pharmacies, and patients. Engineered with isolated role-based dashboards, secure checkout pipelines, and real-time order fulfillment tracking.',
		highlights: [
			{
				title: 'Role-based multi-vendor dashboard',
				detail: 'Isolated portals for admins, sellers, and patients with RBAC middleware.'
			},
			{
				title: 'Stripe payment & webhook sync',
				detail: 'Automated checkout verification and idempotent order reconciliation.'
			},
			{
				title: 'MongoDB aggregation analytics',
				detail: 'Real-time vendor sales metrics, stock alerts, and fulfillment reports.'
			}
		],
		arch: {
			nodes: ['React Client', 'Express API Gateway', 'Auth / Stripe Webhook', 'MongoDB Atlas'],
			metrics: [
				{ label: 'API P95 LATENCY', value: '~140ms' },
				{ label: 'PAYMENT SYNC', value: 'Idempotent' },
				{ label: 'ROLE TIERS', value: '3 Portals' }
			],
			decisions: [
				'Separated Stripe webhook verification from client redirects so orders only finalize after cryptographic signature validation.',
				'Modeled compound MongoDB indexes on vendorId + status + createdAt to keep dashboard aggregations fast under load.',
				'Enforced centralized Express RBAC middleware to isolate admin, seller, and customer endpoints cleanly.'
			]
		}
	},
	{
		id: 'shinerlux',
		title: 'ShinerLux',
		subtitle: 'Real Estate Platform & CRM',
		url: 'shinerlux.app',
		caption: 'Fig. 3.2 — ShinerLux Property Discovery & Agent View',
		role: 'FULL-STACK',
		year: '2024',
		stackLabel: 'REACT + DAISYUI',
		liveUrl: '#',
		githubUrl: '#',
		desc: 'A refined real estate discovery platform and agent CRM. Features filterable property search, responsive architectural galleries, and structured buyer inquiry workflows powered by a modular component system.',
		highlights: [
			{
				title: 'Filterable property search & listings',
				detail: 'Instant multi-criteria filtering by city, category, and budget.'
			},
			{
				title: 'Lead CRM & inquiry pipelines',
				detail: 'Clean status tracking from initial buyer inquiry to scheduled tour.'
			},
			{
				title: 'Modular DaisyUI design system',
				detail: 'Reusable theme tokens enabling fast, consistent UI delivery.'
			}
		],
		arch: {
			nodes: ['React + Router', 'REST Search API', 'JWT / Lead Service', 'MongoDB Listings'],
			metrics: [
				{ label: 'SEARCH FILTERS', value: 'Multi-Facet' },
				{ label: 'UI MODULES', value: 'DaisyUI Kit' },
				{ label: 'LIGHTHOUSE', value: '96+ Score' }
			],
			decisions: [
				'Shifted heavy filtering & pagination to server-side MongoDB queries to avoid sending oversized listing payloads to mobile clients.',
				'Standardized card and modal primitives with DaisyUI to cut duplicate CSS across agent and buyer views.',
				'Implemented optimistic UI updates for bookmarking properties while syncing state asynchronously.'
			]
		}
	},
	{
		id: 'shinefix',
		title: 'Shinefix',
		subtitle: 'On-Demand Home Repair Service',
		url: 'shinefix.app',
		caption: 'Fig. 3.3 — Shinefix Service Booking & Dispatch Tracker',
		role: 'FULL-STACK',
		year: '2024',
		stackLabel: 'MEARN + NEXTUI',
		liveUrl: '#',
		githubUrl: '#',
		desc: 'An on-demand home maintenance platform connecting homeowners with vetted technicians. Streamlines service browsing, authenticated booking requests, and real-time job status tracking.',
		highlights: [
			{
				title: 'Service catalog & booking flows',
				detail: 'Structured categories with transparent pricing and scheduling.'
			},
			{
				title: 'Firebase Auth & protected routes',
				detail: 'Smooth sign-in flows and role-aware route guards.'
			},
			{
				title: 'Real-time booking status tracker',
				detail: 'Clear transitions from pending request to completed service.'
			}
		],
		arch: {
			nodes: ['React + NextUI', 'Express REST API', 'Firebase Auth Guard', 'MongoDB Bookings'],
			metrics: [
				{ label: 'AUTH LAYER', value: 'Firebase JWT' },
				{ label: 'STATUS STATES', value: '4-Stage Flow' },
				{ label: 'MOBILE READY', value: 'Responsive' }
			],
			decisions: [
				'Paired Firebase client authentication with server-verified tokens so booking mutations cannot be spoofed.',
				'Designed a strict 4-stage booking state machine (Pending → Confirmed → In Progress → Completed) to prevent invalid transitions.',
				'Used NextUI accessible form primitives for fast, touch-friendly mobile scheduling.'
			]
		}
	}
];
