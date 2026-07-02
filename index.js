/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { withAsyncStartup } from '@module-federation/metro/bootstrap';

import { name as appName } from './app.json';

const WrappedApp = withAsyncStartup(
  () => require('./App'),
//   () => require('./Fallback') // Optional fallback component
);

AppRegistry.registerComponent(appName,WrappedApp);
