import './demo-fixtures.mjs';
import {registerInkStatusTests} from '../integration/ui-ink-status.mjs';
import {registerResumeTests} from '../integration/page-resume.mjs';
registerInkStatusTests('./?catalog=regular&puzzle=model-demo');registerResumeTests('./?catalog=regular&puzzle=model-demo');
