import {registerDemoFixtures} from './demo-fixtures.mjs';
registerDemoFixtures();
import {registerInkStatusTests} from '../integration/ui-ink-status.mjs';
import {registerResumeTests} from '../integration/page-resume.mjs';
registerInkStatusTests('./?catalog=regular&puzzle=model-demo');registerResumeTests('./?catalog=regular&puzzle=model-demo');
