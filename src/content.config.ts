import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const basicsSchema = z.object({
  name: z.string(),
  label: z.string(),
  image: z.string(),
  email: z.string(),
  url: z.string(),
  location: z.object({
    city: z.string(),
    region: z.string(),
  }),
  profiles: z.array(
    z.object({
      network: z.string(),
      username: z.string(),
      url: z.string(),
    })
  ),
});

const workSchema = z.object({
  name: z.string(),
  position: z.string(),
  startDate: z.date(),
  endDate: z.date().nullable(),
  isRemote: z.boolean().optional().default(true),
});

const summarySchema = z.object({});

const projectSchema = z.object({
  name: z.string(),
  url: z.string().url().optional(),
  highlights: z.array(z.string()),
  github: z.string().url().optional(),
  isActive: z.boolean().optional().default(false),
});

const educationSchema = z.object({
  institution: z.string(),
  area: z.string(),
  startDate: z.string().date(),
  endDate: z.string().date().nullable(),
});

const certificateSchema = z.object({
  name: z.string(),
  organization: z.string(),
  date: z.string().date(),
  url: z.string().url(),
});

const skillSchema = z.object({
  name: z.string(),
});

const softSkillSchema = z.object({
  name: z.string(),
});

const resumeSchema = z.object({
  basics: basicsSchema,
  education: z.array(educationSchema),
  certificates: z.array(certificateSchema),
  skills: z.array(skillSchema),
  softskills: z.array(softSkillSchema),
});

const summaryCollection = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/summary' }),
  schema: summarySchema,
});

const workCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/works' }),
  schema: workSchema,
});

const projectCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: projectSchema,
});

const resumeCollection = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/cv' }),
  schema: resumeSchema,
});

export const collections = {
  cv: resumeCollection,
  works: workCollection,
  summary: summaryCollection,
  projects: projectCollection,
};

export type Resume = z.infer<typeof resumeSchema>;
export type Summary = z.infer<typeof summarySchema>;
export type Work = z.infer<typeof workSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Basics = z.infer<typeof basicsSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Certificate = z.infer<typeof certificateSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type SoftSkill = z.infer<typeof softSkillSchema>;
