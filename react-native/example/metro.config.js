const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const sdk = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);

config.watchFolders = [sdk];
config.resolver.disableHierarchicalLookup = true;
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')];
config.resolver.extraNodeModules = { '@sankara-id/react-native': sdk };

module.exports = config;
