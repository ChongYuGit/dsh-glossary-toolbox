/**
 * 术语工具箱 · 宿主半（cordis 插件）。
 *
 * 这个插件的能力全在浏览器侧（client.js）：宿主进程不需要路由、工具或存储，
 * 术语词库随包分发（构建时内联进 client.js），所以这里只做一次加载日志。
 */

export function apply(ctx) {
  try {
    const logger = ctx && typeof ctx.logger === 'function' ? ctx.logger('glossary-toolbox') : null
    if (logger && typeof logger.debug === 'function') {
      logger.debug('术语工具箱已加载：浏览器半在 conversation.input.left 注册入口')
    }
  } catch (error) {
    // 日志不可用不能影响插件加载
  }
}
