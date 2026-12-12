<script lang="ts">
  import Step from "#lib/components/Step.svelte";
  import HighlightedText from "#lib/components/HighlightedText.svelte";
  import RichLabel from "#lib/components/RichLabel.svelte";
  import FileEarmarkRichText from "@lucide/svelte/icons/file-text";
  import JournalText from "@lucide/svelte/icons/notebook-text";
  import BookA from "@lucide/svelte/icons/book-a";
  import ImageIcon from "@lucide/svelte/icons/image";
  import type { ProjectTranslation } from "#lang/type/project.type.js";
  import type { Locale } from "#lib/enums.js";
  import { translations } from "#lib/translations.js";

  interface Props {
    locale: Locale;
  }

  let { locale }: Props = $props();
  let translation: ProjectTranslation = $derived(translations[locale].project);

  let steps = $derived({
    blog: {
      name: translation.blog.name,
      url: "https://docfunc.com",
      iconComponent: FileEarmarkRichText,
      description: translation.blog.description,
    },
    note: {
      name: translation.note.name,
      url: "https://note.docfunc.com",
      iconComponent: JournalText,
      description: translation.note.description,
    },
    vocabulary: {
      name: translation.vocabulary.name,
      url: "https://vomorize.com",
      iconComponent: BookA,
      description: translation.vocabulary.description,
    },
    preview: {
      name: translation.preview.name,
      url: "https://github.com/yilanboy/preview",
      iconComponent: ImageIcon,
      description: translation.preview.description,
    },
  });
</script>

<section id="project" class="flex flex-col gap-24 py-20">
  <div class="flex flex-col gap-2 text-center dark:text-neutral-50">
    <h6 class="font-caveat text-2xl md:text-4xl">Love sharing!</h6>
    <h3 class="text-3xl font-semibold sm:text-4xl md:text-5xl">
      <RichLabel text={translation.section_title} color="blue" />
    </h3>
  </div>

  <div
    class="mx-auto grid w-full max-w-4xl grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-16 dark:text-neutral-50"
  >
    {#each Object.entries(steps) as [key, step] (key)}
      <Step name={step.name} url={step.url} forwardText={translation.go}>
        {#snippet icon()}
          <step.iconComponent class="size-12" />
        {/snippet}

        {#snippet content()}
          <p class="text-left">
            <HighlightedText text={step.description} />
          </p>
        {/snippet}
      </Step>
    {/each}
  </div>
</section>
