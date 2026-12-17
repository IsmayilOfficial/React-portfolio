import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PORTFOLIO_PROJECTS } from '../data/projects';
import {
  filterProjects,
  formatProjectNumber,
  getAdjacentProject,
} from './filterProjects';

test('catalog contains all 23 projects in numerical order with unique slugs', () => {
  assert.equal(PORTFOLIO_PROJECTS.length, 23);
  const slugs = new Set<string>();
  PORTFOLIO_PROJECTS.forEach((project, idx) => {
    assert.equal(project.number, idx + 1);
    assert.equal(slugs.has(project.slug), false);
    slugs.add(project.slug);

    const htmlPath = path.resolve(process.cwd(), 'projects', project.slug, 'index.html');
    const mainPath = path.resolve(process.cwd(), 'projects', project.slug, 'main.jsx');
    assert.equal(fs.existsSync(htmlPath), true, `Missing runner html for ${project.slug}`);
    assert.equal(fs.existsSync(mainPath), true, `Missing runner main.jsx for ${project.slug}`);
  });
});

test('filterProjects filters by topic group and search query', () => {
  const all = filterProjects(PORTFOLIO_PROJECTS, 'All', '');
  assert.equal(all.length, 23);

  const formsAndRefs = filterProjects(PORTFOLIO_PROJECTS, 'Forms & Refs', '');
  assert.equal(formsAndRefs.length, 5);

  const searchColor = filterProjects(PORTFOLIO_PROJECTS, 'All', 'color');
  assert.equal(searchColor.length, 1);
  assert.equal(searchColor[0].slug, '9-color-generator');

  const searchHook = filterProjects(PORTFOLIO_PROJECTS, 'Context & Reducer', 'reducer');
  assert.equal(searchHook.length >= 2, true);

  const empty = filterProjects(PORTFOLIO_PROJECTS, 'All', 'nonexistent-xyz-999');
  assert.equal(empty.length, 0);
});

test('getAdjacentProject wraps cleanly at start and end boundaries', () => {
  const prevFromFirst = getAdjacentProject(PORTFOLIO_PROJECTS, '1-birthday-reminder', 'prev');
  assert.equal(prevFromFirst?.slug, '23-quiz');

  const nextFromLast = getAdjacentProject(PORTFOLIO_PROJECTS, '23-quiz', 'next');
  assert.equal(nextFromLast?.slug, '1-birthday-reminder');

  const nextFromFirst = getAdjacentProject(PORTFOLIO_PROJECTS, '1-birthday-reminder', 'next');
  assert.equal(nextFromFirst?.slug, '2-tours');
});

test('formatProjectNumber pads single digits to two characters', () => {
  assert.equal(formatProjectNumber(1), '01');
  assert.equal(formatProjectNumber(9), '09');
  assert.equal(formatProjectNumber(23), '23');
});
