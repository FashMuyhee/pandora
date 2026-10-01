module.exports = {
  dependency: {
    platforms: {
      android: {
        packageImportPath: 'import com.margelo.nitro.pandora.nativecore.PandoraCorePackage;',
        packageInstance: 'new PandoraCorePackage()',
      },
      ios: null,
    },
  },
};
