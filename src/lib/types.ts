export type ThemeMode = 'light' | 'dark';

export interface ProfileConfig {
	name: string;
	role: string;
	company: string;
	companyLocation: string;
	email: string;
	location: string;
	coordinates: string;
	dhakaCoords: [number, number];
	githubUsername: string;
	githubUrl: string;
	linkedinUrl: string;
	discordUrl: string;
	discordUsername: string;
	web3formsKey: string;
	portraitUrl: string;
}

export interface NavStop {
	id: string;
	label: string;
	x: number;
	y: number;
	icon: string;
}

export interface SkillTool {
	name: string;
	desc: string;
	icon: string;
}

export interface SkillIsland {
	id: string;
	name: string;
	title: string;
	sub: string;
	path: string;
	lx: number;
	ly: number;
	projects: string[];
	tools: SkillTool[];
}

export interface SeaRoute {
	from: string;
	to: string;
	d: string;
}

export interface ProjectHighlight {
	title: string;
	detail: string;
}

export interface ProjectMetric {
	label: string;
	value: string;
}

export interface ProjectArchitecture {
	nodes: string[];
	metrics: ProjectMetric[];
	decisions: string[];
}

export interface ProjectItem {
	id: string;
	title: string;
	subtitle: string;
	url: string;
	caption: string;
	role: string;
	year: string;
	stackLabel: string;
	liveUrl: string;
	githubUrl: string;
	serverGithubUrl?: string;
	image?: string;
	tools?: string[];
	desc: string;
	highlights: ProjectHighlight[];
	arch: ProjectArchitecture;
}

export interface ExperienceItem {
	id: string;
	outpostLabel: string;
	numeral: string;
	dates: string;
	duration?: string;
	role: string;
	sub: string;
	company: string;
	location: string;
	stamp: string;
	isCurrent?: boolean;
	bullets: string[];
	stack: string[];
}

export type LandmarkKind = 'tent' | 'cairn' | 'tower';

export interface EndorsementItem {
	id: string;
	code: string;
	camp: string;
	landmark: LandmarkKind;
	distance: string;
	cx?: number;
	cy?: number;
	progFraction?: number;
	stamp: string;
	author: string;
	initials: string;
	role: string;
	company: string;
	date: string;
	projectId: string;
	quote: string;
}

export interface LanguageStat {
	name: string;
	pct: number;
	color: string;
}

export interface ActivityYearData {
	total: number;
	longestStreak: string;
	currentStreak: string;
	mostActiveDay: string;
	topLanguage: string;
	publicRepos: string;
	languages: LanguageStat[];
	weeks: number[];
}

export interface CommandItem {
	label: string;
	group: string;
	action: () => void;
}
