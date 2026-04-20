package com.sky.service.impl;

import com.sky.entity.Notification;
import com.sky.mapper.NotificationMapper;
import com.sky.service.NotificationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    @Autowired
    private NotificationMapper notificationMapper;

    @Override
    public void sendNotification(Long userId, String title, String content, Integer type, String relatedId) {
        Notification notification = Notification.builder()
                .userId(userId)
                .title(title)
                .content(content)
                .type(type)
                .isRead(0)
                .relatedId(relatedId)
                .createTime(LocalDateTime.now())
                .build();

        notificationMapper.insert(notification);
        log.info("发送通知给用户: userId={}, title={}", userId, title);
    }

    @Override
    public void sendNewOrderNotification(Long adminId, Long orderId) {
        String title = "新订单提醒";
        String content = "您有一个新的服务订单，订单ID: " + orderId;
        sendNotification(adminId, title, content, 1, String.valueOf(orderId));
    }

    @Override
    public void sendOrderStatusChangeNotification(Long userId, Long orderId, Integer status) {
        String statusText = getStatusText(status);
        String title = "订单状态变更";
        String content = "您的订单(ID: " + orderId + ")状态已变更为: " + statusText;
        sendNotification(userId, title, content, 2, String.valueOf(orderId));
    }

    @Override
    public void sendAuditResultNotification(Long userId, Long runnerId, Boolean approved, String remark) {
        String title = approved ? "审核通过" : "审核未通过";
        String content = approved
                ? "恭喜！您的跑腿员申请已通过审核。"
                : "抱歉，您的跑腿员申请未通过审核。原因: " + (remark != null ? remark : "未知");
        sendNotification(userId, title, content, 3, String.valueOf(runnerId));
    }

    @Override
    public List<Notification> getNotifications(Long userId, Integer isRead) {
        return notificationMapper.getByUserId(userId, isRead);
    }

    @Override
    public void markAsRead(Long id) {
        notificationMapper.markAsRead(id);
    }

    @Override
    public void markAllAsRead(Long userId) {
        notificationMapper.markAllAsRead(userId);
    }

    @Override
    public Integer countUnread(Long userId) {
        return notificationMapper.countUnread(userId);
    }

    @Override
    public void deleteNotification(Long id) {
        notificationMapper.deleteById(id);
    }

    private String getStatusText(Integer status) {
        switch (status) {
            case 0:
                return "待接单";
            case 1:
                return "进行中";
            case 2:
                return "已完成";
            case 3:
                return "已取消";
            default:
                return "未知状态";
        }
    }
}
