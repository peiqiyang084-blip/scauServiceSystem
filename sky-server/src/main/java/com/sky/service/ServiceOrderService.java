package com.sky.service;

import com.sky.dto.ServiceOrderDTO;
import com.sky.entity.ServiceOrder;
import com.sky.result.PageResult;
import com.sky.vo.ServiceOrderVO;

import java.util.List;

public interface ServiceOrderService {

    void save(ServiceOrderDTO serviceOrderDTO);

    PageResult pageQuery(ServiceOrderDTO serviceOrderDTO);

    void deleteBatch(List<Long> ids);

    ServiceOrderVO getById(Long id);

    void update(ServiceOrderDTO serviceOrderDTO);

    void updateStatus(Integer status, Long id);

    List<ServiceOrder> list(Long categoryId);

    /**
     * 用户取消订单
     * @param id
     * @param cancelReason
     */
    void userCancelById(Long id, String cancelReason);

    /**
     * 跑腿员接单
     * @param id
     * @param runnerId
     */
    void confirmOrder(Long id, Long runnerId);

    /**
     * 完成订单
     * @param id
     */
    void completeOrder(Long id);

    /**
     * 用户端订单分页查询
     * @param userId
     * @param status
     * @param page
     * @param pageSize
     * @return
     */
    PageResult pageQuery4User(Long userId, Integer status, int page, int pageSize);
}
