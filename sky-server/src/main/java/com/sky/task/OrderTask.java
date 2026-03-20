package com.sky.task;


import com.sky.entity.Orders;
import com.sky.mapper.OrderMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@Slf4j
public class OrderTask {

    @Autowired
    private OrderMapper orderMapper;
    /**
     * 订单超时取消
     */
    @Scheduled(cron = "0 * * * * ? ")//每分钟执行一次
    public void processTimeoutOrder(){
        log.info("定时处理订单超时取消");

        LocalDateTime time = LocalDateTime.now().plusMinutes(-15);
        List<Orders> orderList = orderMapper.getByStatusAndOrderTime(Orders.PENDING_PAYMENT, time);

        if(orderList != null && !orderList.isEmpty()){
            for (Orders order : orderList) {
                orderMapper.update(Orders.builder()
                        .id(order.getId())
                        .status(Orders.CANCELLED)
                        .cancelReason("订单超时取消")
                        .cancelTime(LocalDateTime.now())
                        .build());
            }
        }
    }

    /**
     * 处理长时间派送的订单
     */
    @Scheduled(cron = "0 0 1 * * ? ")//每日凌晨1点执行一次
    public void processDeliveryOrder(){
        log.info("定时处理长时间派送的订单");
        LocalDateTime time = LocalDateTime.now().plusMinutes(-60);
        List<Orders> orderList = orderMapper.getByStatusAndOrderTime(Orders.DELIVERY_IN_PROGRESS, time);
        if(orderList != null && !orderList.isEmpty()){
            for (Orders order : orderList) {
                orderMapper.update(Orders.builder()
                        .id(order.getId())
                        .status(Orders.COMPLETED)
                        .deliveryTime(LocalDateTime.now())
                        .build());
            }
        }
    }
}
