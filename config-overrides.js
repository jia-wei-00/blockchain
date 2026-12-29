// CRA 5 emits webpack-dev-server 4 options; map the ones removed in v5.
const devServer = (createConfig) => (proxy, allowedHost) => {
  const { https, onBeforeSetupMiddleware, onAfterSetupMiddleware, ...config } =
    createConfig(proxy, allowedHost);

  return {
    ...config,
    server: https
      ? { type: "https", options: https === true ? {} : https }
      : "http",
    setupMiddlewares(middlewares, server) {
      onBeforeSetupMiddleware(server);
      onAfterSetupMiddleware({
        app: { use: (middleware) => middlewares.push(middleware) },
      });
      return middlewares;
    },
  };
};

module.exports = { devServer };
