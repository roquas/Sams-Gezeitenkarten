import {registerDemoFixtures} from './demo-fixtures.mjs';
registerDemoFixtures();
import {registerChartScrollTests} from '../integration/chart-scroll.mjs';
registerChartScrollTests('./?catalog=regular&puzzle=model-demo');
