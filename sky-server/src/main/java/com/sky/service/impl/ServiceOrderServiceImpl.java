package com.sky.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.sky.constant.StatusConstant;
import com.sky.dto.ServiceOrderDTO;
import com.sky.entity.ServiceOrder;
import com.sky.exception.OrderNotFoundException;
import com.sky.mapper.ServiceOrderMapper;
import com.sky.result.PageResult;
import com.sky.service.ServiceOrderService;
import com.sky.vo.ServiceOrderVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务订单 Service 实现
 */
@Service
@Slf4j
public class ServiceOrderServiceImpl implements ServiceOrderService {

    @Autowired
    private ServiceOrderMapper serviceOrderMapper;

    /**
     * 新增服务订单
     * @param serviceOrderDTO
     */
    public void save(ServiceOrderDTO serviceOrderDTO) {
        ServiceOrder serviceOrder = new ServiceOrder();
        BeanUtils.copyProperties(serviceOrderDTO, serviceOrder);

        //设置默认状态
        serviceOrder.setStatus(StatusConstant.ORDER_PENDING);

        serviceOrderMapper.insert(serviceOrder);
    }

    /**
     * 分页查询
     * @param serviceOrderDTO
     * @return
     */
    public PageResult pageQuery(ServiceOrderDTO serviceOrderDTO) {
        PageHelper.startPage(serviceOrderDTO.getPage(), serviceOrderDTO.getPageSize());
        Page<ServiceOrderVO> page = serviceOrderMapper.pageQuery(serviceOrderDTO);
        return new PageResult(page.getTotal(), page.getResult());
    }

    /**
     * 批量删除订单
     * @param ids
     */
    public void deleteBatch(List<Long> ids) {
        for (Long id : ids) {
            ServiceOrder order = serviceOrderMapper.getById(id);
            if (order == null) {
                throw new OrderNotFoundException("订单不存在：" + id);
            }
            serviceOrderMapper.deleteById(id);
        }
    }

    /**
     * 根据 id 查询订单
     * @param id
     * @return
     */
    public ServiceOrderVO getById(Long id) {
        ServiceOrder order = serviceOrderMapper.getById(id);
        if (order == null) {
            throw new OrderNotFoundException("订单不存在：" + id);
        }

        ServiceOrderVO vo = new ServiceOrderVO();
        BeanUtils.copyProperties(order, vo);

        //查询分类名称
        //TODO 可以通过 categoryMapper 查询分类名称
        return vo;
    }

    /**
     * 修改服务订单
     * @param serviceOrderDTO
     */
    public void update(ServiceOrderDTO serviceOrderDTO) {
        ServiceOrder serviceOrder = new ServiceOrder();
        BeanUtils.copyProperties(serviceOrderDTO, serviceOrder);
        serviceOrder.setUpdateTime(LocalDateTime.now());
        serviceOrderMapper.update(serviceOrder);
    }

    /**
     * 设置订单状态
     * @param status
     * @param id
     */
    public void updateStatus(Integer status, Long id) {
        ServiceOrder serviceOrder = serviceOrderMapper.getById(id);
        if (serviceOrder == null) {
            throw new OrderNotFoundException("订单不存在：" + id);
        }

        serviceOrder.setStatus(status);
        serviceOrderMapper.update(serviceOrder);
    }

    /**
     * 根据分类查询订单
     * @param categoryId
     * @return
     */
    public List<ServiceOrder> list(Long categoryId) {
        return serviceOrderMapper.list(categoryId);
    }
}
