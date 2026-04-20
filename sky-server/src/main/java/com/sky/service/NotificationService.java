package com.sky.service;

import com.sky.entity.Notification;
import java.util.List;

public interface NotificationService {

    void sendNotification(Long userId, String title, String content, Integer type, String relatedId);

    void sendNewOrderNotification(Long adminId, Long orderId);

    void sendOrderStatusChangeNotification(Long userId, Long orderId, Integer status);

    void sendAuditResultNotification(Long userId, Long runnerId, Boolean approved, String remark);

    List<Notification> getNotifications(Long userId, Integer isRead);

    void markAsRead(Long id);

    void markAllAsRead(Long userId);

    Integer countUnread(Long userId);

    void deleteNotification(Long id);
}
