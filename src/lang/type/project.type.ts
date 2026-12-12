type ProjectDetail = {
  name: string;
  description: string;
};

type ProjectTranslation = {
  section_title: string;
  blog: ProjectDetail;
  note: ProjectDetail;
  vocabulary: ProjectDetail;
  preview: ProjectDetail;
  go: string;
};

export type { ProjectTranslation, ProjectDetail };
