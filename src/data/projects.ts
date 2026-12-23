// The words are in src/text/projects.yaml.
import { PROJECT_TEXT } from '../lib/text';
export type Project = {
  id: string; title: string; line: string; when: string; since?: string; built: string; stack: string[];
  worked: string; didnt: string; body?: { h: string; p: string[] }[];
  links: { label: string; href: string }[]; earlier?: boolean;
};
export const PROJECTS = PROJECT_TEXT.projects as Project[];
export const EARLIER = PROJECT_TEXT.earlier as { title: string; line?: string }[];
export const NEXT = PROJECT_TEXT.next as { title: string; line: string }[];
