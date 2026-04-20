package com.sky.controller.admin;

import com.sky.context.BaseContext;
import com.sky.entity.Notification;
import com.sky.result.Result;
import com.sky.service.NotificationService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/notification")
@Api(tags = "消息通知管理接口")
@Slf4j
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/list")
    @ApiOperation("获取通知列表")
    public Result<List<Notification>> getNotifications(@RequestParam(required = false) Integer isRead) {
        Long userId = BaseContext.getCurrentId();
        log.info("获取通知列表: userId={}, isRead={}", userId, isRead);
        List<Notification> notifications = notificationService.getNotifications(userId, isRead);
        return Result.success(notifications);
    }

    @PutMapping("/read/{id}")
    @ApiOperation("标记为已读")
    public Result<String> markAsRead(@PathVariable Long id) {
        log.info("标记通知为已读: id={}", id);
        notificationService.markAsRead(id);
        return Result.success("操作成功");
    }

    @PutMapping("/readAll")
    @ApiOperation("全部标记为已读")
    public Result<String> markAllAsRead() {
        Long userId = BaseContext.getCurrentId();
        log.info("全部标记为已读: userId={}", userId);
        notificationService.markAllAsRead(userId);
        return Result.success("操作成功");
    }

    @GetMapping("/unreadCount")
    @ApiOperation("获取未读数量")
    public Result<Integer> countUnread() {
        Long userId = BaseContext.getCurrentId();
        log.info("获取未读数量: userId={}", userId);
        Integer count = notificationService.countUnread(userId);
        return Result.success(count);
    }

    @DeleteMapping("/{id}")
    @ApiOperation("删除通知")
    public Result<String> deleteNotification(@PathVariable Long id) {
        log.info("删除通知: id={}", id);
        notificationService.deleteNotification(id);
        return Result.success("删除成功");
    }
}
