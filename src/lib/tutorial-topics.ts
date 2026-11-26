import { PUBLIC_LEARNING_RESOURCES, type PublicLearningResource } from '@/lib/public-learning-catalogue';

const topics = [
  { id: 'programming', label: 'Programming languages' },
  { id: 'dsa', label: 'Data structures & algorithms' },
  { id: 'web', label: 'Web & mobile development' },
  { id: 'databases', label: 'SQL & databases' },
  { id: 'core-cs', label: 'Computer science & system design' },
  { id: 'ai-data', label: 'AI & data engineering' },
  { id: 'cloud', label: 'Cloud & DevOps' },
  { id: 'tools', label: 'Developer tools' },
  { id: 'quality', label: 'Security & testing' },
  { id: 'interviews', label: 'Interview preparation' },
] as const;

type TopicId = (typeof topics)[number]['id'];
export type TutorialGroup = { id: TopicId; label: string; resources: PublicLearningResource[] };

const topicById: Partial<Record<string, TopicId>> = {
  javascript: 'programming', python: 'programming',
  'javascript-foundations': 'programming', 'python-foundations': 'programming',
  'java-oop-foundations': 'programming', 'typescript-foundations': 'programming',
  'c-programming-foundations': 'programming', 'cpp-foundations': 'programming',
  'python-first-steps': 'programming', 'python-data-structures': 'programming', 'python-practical-programming': 'programming',
  'sql-analytics-engineering': 'databases',
  'computer-science-foundations': 'core-cs', 'system-design': 'core-cs',
  'developer-tools-foundations': 'tools', testing: 'quality',
};

const topicByTrack: Partial<Record<string, TopicId>> = {
  DATABASE: 'databases', DATA: 'ai-data', AI: 'ai-data',
  CLOUD: 'cloud', DEVOPS: 'cloud', SECURITY: 'quality', JOB: 'interviews',
};

function topicFor(resource: PublicLearningResource): TopicId {
  if (resource.jobPrep) return 'interviews';
  if (resource.id === 'dsa' || resource.id.startsWith('dsa-')) return 'dsa';
  return topicById[resource.id] ?? topicByTrack[resource.track] ?? 'web';
}

export const TUTORIAL_GROUPS: TutorialGroup[] = topics.map(topic => ({
  ...topic,
  resources: PUBLIC_LEARNING_RESOURCES.filter(resource => topicFor(resource) === topic.id),
}));
