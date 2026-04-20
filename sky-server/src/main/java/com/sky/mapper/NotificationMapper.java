package com.sky.mapper;

import com.sky.entity.Notification;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface NotificationMapper {

    void insert(Notification notification);

    List<Notification> getByUserId(@Param("userId") Long userId, @Param("isRead") Integer isRead);

    void markAsRead(@Param("id") Long id);

    void markAllAsRead(@Param("userId") Long userId);

    Integer countUnread(@Param("userId") Long userId);

    void deleteById(@Param("id") Long id);
}
