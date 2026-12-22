import { existsSync } from 'node:fs';
import { getCollection } from 'astro:content';

export const name = 'Matthis Bernardini';
export const email = 'matthis.bernardini@gmail.com';
export const github = 'https://github.com/TizMax';

/** Prefixes an internal link with the configured base path. */
export const url = (path = '') => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path;

/** Résumé links appear once public/resume.pdf exists. */
export const resume = existsSync('public/resume.pdf') ? url('resume.pdf') : undefined;

export const getProjects = async () => (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);

export const skills = [
  ['Machine learning', 'PyTorch, Keras, Scikit-learn, NumPy, Pandas'],
  ['Robotics', 'ROS, OpenCV, SLAM, Kalman filtering'],
  ['Programming', 'Python, C, C++, TypeScript, Java, Julia'],
  ['Infrastructure', 'Docker, Kubernetes, CI/CD, AWS, GCP'],
];
