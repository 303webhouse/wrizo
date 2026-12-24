// The three mends of visual/88-read, photographed: day and night by the job's tones; -mix is a light page in a dark room. Frames only.
import walk from './walk3-dec23.mjs';
const mix = (name) => (app, ctx) => walk[name](app, { ...ctx, tone: 'dark' });
export default { 'delete-day': walk['ask-delete'], 'publish-day': walk['way-publish'], 'project-day': walk['ask-newproject'], 'delete-mix': mix('ask-delete'), 'publish-mix': mix('way-publish') };
