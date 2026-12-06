Object.defineProperty(exports, '__esModule', { value: true })
exports.SERVER_HOST = void 0
require('../../client.d')
exports.SERVER_HOST =
  typeof window === 'undefined'
    ? __INTERNAL_SERVER_URL__
    : __EXTERNAL_SERVER_URL__
