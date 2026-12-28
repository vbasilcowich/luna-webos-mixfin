// MPL-2.0
import { execFileSync } from 'node:child_process';

const owner = 'vbasilcowich';
const repo = owner + '/luna-webos-mixfin';
const title = 'Luna webOS Mixfin';
const gh = (...args) => execFileSync('gh', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit']
}).trim();
const project = (...args) => JSON.parse(gh('project', ...args, '--owner', owner, '--format', 'json'));

if (gh('api', 'user', '--jq', '.login') !== owner) throw new Error('Sign in as the repository owner.');
const list = project('list', '--closed', '--limit', '1000');
if (list.totalCount > list.projects.length) throw new Error('Check the full project list before proceeding.');
const matches = list.projects.filter(p => p.title === title);
if (matches.length > 1 || matches[0]?.closed) throw new Error('Resolve duplicate or closed projects first.');
const issues = gh('api', '--paginate', 'repos/' + repo + '/issues?milestone=1&state=all&per_page=100',
    '--jq', '.[] | select(.pull_request == null) | .html_url').split(/\s+/).filter(Boolean);
if (!issues.length) throw new Error('No milestone issues found.');
const board = matches[0] ?? project('create', '--title', title);
const number = String(board.number);
gh('project', 'link', number, '--owner', owner, '--repo', repo);
const existing = project('item-list', number, '--limit', '1000');
const urls = new Set(existing.items.map(item => item.content?.url));
for (const url of issues) {
    if (!urls.has(url)) gh('project', 'item-add', number, '--owner', owner, '--url', url);
}
console.log(board.url);
