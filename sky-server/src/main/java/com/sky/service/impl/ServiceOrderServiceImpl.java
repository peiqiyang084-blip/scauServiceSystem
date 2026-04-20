package com.sky.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.sky.context.BaseContext;
import com.sky.dto.ServiceOrderDTO;
import com.sky.entity.ServiceOrder;
import com.sky.exception.OrderNotFoundException;
import com.sky.mapper.RunnerMapper;
import com.sky.mapper.ServiceOrderMapper;
import com.sky.result.PageResult;
import com.sky.service.NotificationService;
import com.sky.service.ServiceOrderService;
import com.sky.vo.ServiceOrderVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
public class ServiceOrderServiceImpl implements ServiceOrderService {

    @Autowired
    private ServiceOrderMapper serviceOrderMapper;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private RunnerMapper runnerMapper;

    public void save(ServiceOrderDTO serviceOrderDTO) {
        ServiceOrder serviceOrder = new ServiceOrder();
        BeanUtils.copyProperties(serviceOrderDTO, serviceOrder);

        serviceOrder.setStatus(ServiceOrder.PENDING);
        serviceOrder.setCreateTime(LocalDateTime.now());
        serviceOrder.setUpdateTime(LocalDateTime.now());
        Long userId = BaseContext.getCurrentId();
        serviceOrder.setCreateUser(userId);

        serviceOrderMapper.insert(serviceOrder);

        log.info("新订单创建成功，订单ID: {}", serviceOrder.getId());

        notificationService.sendNewOrderNotification(1L, serviceOrder.getId());
    }

    public PageResult pageQuery(ServiceOrderDTO serviceOrderDTO) {
        PageHelper.startPage(serviceOrderDTO.getPage(), serviceOrderDTO.getPageSize());
        Page<ServiceOrderVO> page = serviceOrderMapper.pageQuery(serviceOrderDTO);
        return new PageResult(page.getTotal(), page.getResult());
    }

    public void deleteBatch(List<Long> ids) {
        for (Long id : ids) {
            ServiceOrder order = serviceOrderMapper.getById(id);
            if (order == null) {
                throw new OrderNotFoundException("订单不存在：" + id);
            }
            serviceOrderMapper.deleteById(id);
        }
    }

    public ServiceOrderVO getById(Long id) {
        ServiceOrder order = serviceOrderMapper.getById(id);
        if (order == null) {
            throw new OrderNotFoundException("订单不存在：" + id);
        }

        ServiceOrderVO vo = new ServiceOrderVO();
        BeanUtils.copyProperties(order, vo);

        return vo;
    }

    public void update(ServiceOrderDTO serviceOrderDTO) {
        ServiceOrder serviceOrder = new ServiceOrder();
        BeanUtils.copyProperties(serviceOrderDTO, serviceOrder);
        serviceOrder.setUpdateTime(LocalDateTime.now());
        serviceOrderMapper.update(serviceOrder);
    }

    public void updateStatus(Integer status, Long id) {
        ServiceOrder serviceOrder = serviceOrderMapper.getById(id);
        if (serviceOrder == null) {
            throw new OrderNotFoundException("订单不存在：" + id);
        }

        Integer oldStatus = serviceOrder.getStatus();
        serviceOrder.setStatus(status);
        serviceOrder.setUpdateTime(LocalDateTime.now());
        serviceOrderMapper.update(serviceOrder);

        if (serviceOrder.getCreateUser() != null && !oldStatus.equals(status)) {
            notificationService.sendOrderStatusChangeNotification(
                    serviceOrder.getCreateUser(),
                    id,
                    status
            );
        }
    }

    public List<ServiceOrder> list(Long categoryId) {
        return serviceOrderMapper.list(categoryId);
    }

    @Override
    @Transactional
    public void userCancelById(Long id, String cancelReason) {
        ServiceOrder order = serviceOrderMapper.getById(id);
        if (order == null) {
            throw new OrderNotFoundException("订单不存在：" + id);
        }

        if (!order.getStatus().equals(ServiceOrder.PENDING)) {
            throw new RuntimeException("订单状态错误，只有待接单状态才能取消");
        }

        order.setStatus(ServiceOrder.CANCELLED);
        order.setCancelReason(cancelReason);
        order.setUpdateTime(LocalDateTime.now());
        order.setUpdateUser(BaseContext.getCurrentId());
        serviceOrderMapper.update(order);

        if (order.getCreateUser() != null) {
            notificationService.sendOrderStatusChangeNotification(
                    order.getCreateUser(),
                    id,
                    ServiceOrder.CANCELLED
            );
        }
    }

    @Override
    @Transactional
    public void confirmOrder(Long id, Long runnerId) {
        ServiceOrder order = serviceOrderMapper.getById(id);
        if (order == null) {
            throw new OrderNotFoundException("订单不存在：" + id);
        }

        if (!order.getStatus().equals(ServiceOrder.PENDING)) {
            throw new RuntimeException("订单状态错误，只有待接单状态才能接单");
        }

        order.setStatus(ServiceOrder.ACCEPTED);
        order.setRunnerId(runnerId);
        order.setUpdateTime(LocalDateTime.now());
        order.setUpdateUser(runnerId);
        serviceOrderMapper.update(order);

        runnerMapper.incrementTotalOrders(runnerId);

        if (order.getCreateUser() != null) {
            notificationService.sendOrderStatusChangeNotification(
                    order.getCreateUser(),
                    id,
                    ServiceOrder.ACCEPTED
            );
        }
    }

    @Override
    @Transactional
    public void completeOrder(Long id) {
        ServiceOrder order = serviceOrderMapper.getById(id);
        if (order == null) {
            throw new OrderNotFoundException("订单不存在：" + id);
        }

        if (!order.getStatus().equals(ServiceOrder.ACCEPTED)) {
            throw new RuntimeException("订单状态错误，只有进行中状态才能完成");
        }

        order.setStatus(ServiceOrder.COMPLETED);
        order.setCompleteTime(LocalDateTime.now());
        order.setUpdateTime(LocalDateTime.now());
        serviceOrderMapper.update(order);

        if (order.getRunnerId() != null) {
            BigDecimal serviceFee = order.getServiceFee();
            if (serviceFee != null) {
                com.sky.entity.Runner runner = runnerMapper.getById(order.getRunnerId());
                if (runner != null) {
                    BigDecimal currentBalance = runner.getBalance() != null ? runner.getBalance() : BigDecimal.ZERO;
                    BigDecimal newBalance = currentBalance.add(serviceFee);
                    runnerMapper.updateBalance(order.getRunnerId(), newBalance);
                    log.info("跑腿员 {} 余额更新: {} -> {}", order.getRunnerId(), currentBalance, newBalance);
                }
            }
        }

        if (order.getCreateUser() != null) {
            notificationService.sendOrderStatusChangeNotification(
                    order.getCreateUser(),
                    id,
                    ServiceOrder.COMPLETED
            );
        }
    }

    @Override
    public PageResult pageQuery4User(Long userId, Integer status, int page, int pageSize) {
        PageHelper.startPage(page, pageSize);

        ServiceOrderDTO dto = new ServiceOrderDTO();
        dto.setPage(page);
        dto.setPageSize(pageSize);

        Page<ServiceOrderVO> result = serviceOrderMapper.pageQuery4User(userId, status);
        return new PageResult(result.getTotal(), result.getResult());
    }
}
