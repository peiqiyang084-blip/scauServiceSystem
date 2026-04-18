import request from './request'

export const workspaceApi = {
  businessData() {
    return request.get('/admin/workspace/businessData')
  }
}