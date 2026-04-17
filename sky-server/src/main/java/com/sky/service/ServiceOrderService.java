package com.sky.service;

import com.sky.dto.ServiceOrderDTO;
import com.sky.entity.ServiceOrder;
import com.sky.result.PageResult;
import com.sky.vo.ServiceOrderVO;

import java.util.List;

/**
 * 服务订单 Service
 */
public interface ServiceOrderService {

    /**
     * 新增服务订单
     * @param serviceOrderDTO
     */
    void save(ServiceOrderDTO serviceOrderDTO);

    /**
     * 分页查询
     * @param serviceOrderDTO
     * @return
     */
    PageResult pageQuery(ServiceOrderDTO serviceOrderDTO);

    /**
     * 批量删除订单
     * @param ids
     */
    void deleteBatch(List<Long> ids);

    /**
     * 根据 id 查询订单
     * @param id
     * @return
     */
    ServiceOrderVO getById(Long id);

    /**
     * 修改服务订单
     * @param serviceOrderDTO
     */
    void update(ServiceOrderDTO serviceOrderDTO);

    /**
     * 设置订单状态
     * @param status
     * @param id
     */
    void updateStatus(Integer status, Long id);

    /**
     * 根据分类查询订单
     * @param categoryId
     * @return
     */
    List<ServiceOrder> list(Long categoryId);
}
