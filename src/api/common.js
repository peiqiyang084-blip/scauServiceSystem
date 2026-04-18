import request from './request'

export const commonApi = {
  upload(formData) {
    return request.post('/admin/common/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}