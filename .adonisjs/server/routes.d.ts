import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'signup': { paramsTuple?: []; params?: {} }
    'signup.store': { paramsTuple?: []; params?: {} }
    'login': { paramsTuple?: []; params?: {} }
    'login.store': { paramsTuple?: []; params?: {} }
    'forgot_password.create': { paramsTuple?: []; params?: {} }
    'forgot_password.store': { paramsTuple?: []; params?: {} }
    'forgot_password.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'forgot_password.reset': { paramsTuple?: []; params?: {} }
    'verify_email': { paramsTuple?: []; params?: {} }
    'two_factor.index': { paramsTuple?: []; params?: {} }
    'two_factor.verify': { paramsTuple?: []; params?: {} }
    'verify_info': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'explore': { paramsTuple?: []; params?: {} }
    'logout': { paramsTuple?: []; params?: {} }
    'tweets.index': { paramsTuple?: []; params?: {} }
    'tweets.show': { paramsTuple: [ParamValue,ParamValue]; params: {'username': ParamValue,'id': ParamValue} }
    'tweets.store': { paramsTuple?: []; params?: {} }
    'tweets.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tweets.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'comments.store': { paramsTuple?: []; params?: {} }
    'comments.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tweets.retweet': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tweets.unretweet': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'compose.tweet': { paramsTuple?: []; params?: {} }
    'likes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'likes.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'follows.requests': { paramsTuple?: []; params?: {} }
    'follows.accept': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'follows.reject': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'follows.followers': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
    'follows.following': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
    'follows.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'follows.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'blocks.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'blocks.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'profile.update': { paramsTuple?: []; params?: {} }
    'profile.settings': { paramsTuple?: []; params?: {} }
    'profile.updatePassword': { paramsTuple?: []; params?: {} }
    'profile.updatePrivacy': { paramsTuple?: []; params?: {} }
    'grok.page': { paramsTuple?: []; params?: {} }
    'grok.analyze': { paramsTuple?: []; params?: {} }
    'grok.generate': { paramsTuple?: []; params?: {} }
    'grok.hashtags': { paramsTuple?: []; params?: {} }
    'hashtags.show': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'search.index': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
  }
  GET: {
    'signup': { paramsTuple?: []; params?: {} }
    'login': { paramsTuple?: []; params?: {} }
    'forgot_password.create': { paramsTuple?: []; params?: {} }
    'forgot_password.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verify_email': { paramsTuple?: []; params?: {} }
    'two_factor.index': { paramsTuple?: []; params?: {} }
    'verify_info': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'explore': { paramsTuple?: []; params?: {} }
    'tweets.index': { paramsTuple?: []; params?: {} }
    'tweets.show': { paramsTuple: [ParamValue,ParamValue]; params: {'username': ParamValue,'id': ParamValue} }
    'compose.tweet': { paramsTuple?: []; params?: {} }
    'follows.requests': { paramsTuple?: []; params?: {} }
    'follows.followers': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
    'follows.following': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
    'profile.settings': { paramsTuple?: []; params?: {} }
    'grok.page': { paramsTuple?: []; params?: {} }
    'grok.analyze': { paramsTuple?: []; params?: {} }
    'hashtags.show': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'search.index': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
  }
  HEAD: {
    'signup': { paramsTuple?: []; params?: {} }
    'login': { paramsTuple?: []; params?: {} }
    'forgot_password.create': { paramsTuple?: []; params?: {} }
    'forgot_password.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verify_email': { paramsTuple?: []; params?: {} }
    'two_factor.index': { paramsTuple?: []; params?: {} }
    'verify_info': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'explore': { paramsTuple?: []; params?: {} }
    'tweets.index': { paramsTuple?: []; params?: {} }
    'tweets.show': { paramsTuple: [ParamValue,ParamValue]; params: {'username': ParamValue,'id': ParamValue} }
    'compose.tweet': { paramsTuple?: []; params?: {} }
    'follows.requests': { paramsTuple?: []; params?: {} }
    'follows.followers': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
    'follows.following': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
    'profile.settings': { paramsTuple?: []; params?: {} }
    'grok.page': { paramsTuple?: []; params?: {} }
    'grok.analyze': { paramsTuple?: []; params?: {} }
    'hashtags.show': { paramsTuple: [ParamValue]; params: {'name': ParamValue} }
    'search.index': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple: [ParamValue]; params: {'username': ParamValue} }
  }
  POST: {
    'signup.store': { paramsTuple?: []; params?: {} }
    'login.store': { paramsTuple?: []; params?: {} }
    'forgot_password.store': { paramsTuple?: []; params?: {} }
    'forgot_password.reset': { paramsTuple?: []; params?: {} }
    'two_factor.verify': { paramsTuple?: []; params?: {} }
    'logout': { paramsTuple?: []; params?: {} }
    'tweets.store': { paramsTuple?: []; params?: {} }
    'comments.store': { paramsTuple?: []; params?: {} }
    'tweets.retweet': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'likes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'follows.accept': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'follows.reject': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'follows.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'blocks.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'profile.update': { paramsTuple?: []; params?: {} }
    'profile.updatePassword': { paramsTuple?: []; params?: {} }
    'profile.updatePrivacy': { paramsTuple?: []; params?: {} }
    'grok.generate': { paramsTuple?: []; params?: {} }
    'grok.hashtags': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'tweets.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'tweets.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'comments.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tweets.unretweet': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'likes.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'follows.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'blocks.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}