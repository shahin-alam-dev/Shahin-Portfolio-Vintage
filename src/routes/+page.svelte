<script lang="ts">
	import AtlasBackdrop from '#lib/components/layout/AtlasBackdrop.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import Preloader from '#lib/components/layout/Preloader.svelte';
	import TrailNav from '#lib/components/layout/TrailNav.svelte';
	import UtilityHeader from '#lib/components/layout/UtilityHeader.svelte';
	import ArchitectureModal from '#lib/components/modals/ArchitectureModal.svelte';
	import CommandPaletteModal from '#lib/components/modals/CommandPaletteModal.svelte';
	import DispatchLogModal from '#lib/components/modals/DispatchLogModal.svelte';
	import ResumeModal from '#lib/components/modals/ResumeModal.svelte';
	import ActivitySection from '#lib/components/sections/ActivitySection.svelte';
	import ContactSection from '#lib/components/sections/ContactSection.svelte';
	import EndorsementsSection from '#lib/components/sections/EndorsementsSection.svelte';
	import ExperienceSection from '#lib/components/sections/ExperienceSection.svelte';
	import HeroSection from '#lib/components/sections/HeroSection.svelte';
	import ProjectsSection from '#lib/components/sections/ProjectsSection.svelte';
	import SkillsArchipelago from '#lib/components/sections/SkillsArchipelago.svelte';
	import Toast from '#lib/components/ui/Toast.svelte';
</script>

<Preloader />
<AtlasBackdrop />
<TrailNav />
<UtilityHeader />

<main class="main-offset relative z-10">
	<HeroSection />
	<SkillsArchipelago />
	<ProjectsSection />
	<ExperienceSection />
	<ActivitySection />
	<EndorsementsSection />
	<ContactSection />
</main>

<Footer />

<DispatchLogModal />
<ArchitectureModal />
<CommandPaletteModal />
<ResumeModal />
<Toast />
