package com.sky.controller.user;

import com.sky.context.BaseContext;
import com.sky.dto.ServiceOrderDTO;
import com.sky.entity.ServiceOrder;
import com.sky.result.PageResult;
import com.sky.result.Result;
import com.sky.service.ServiceOrderService;
import com.sky.vo.ServiceOrderVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController("userServiceOrderController")
@RequestMapping("/user/serviceOrder")
@Api(tags = "用户端 - 服务订单接口")
@Slf4j
public class ServiceOrderController {

    @Autowired
    private ServiceOrderService serviceOrderService;

    @PostMapping
    @ApiOperation("用户下单")
    public Result save(@RequestBody ServiceOrderDTO serviceOrderDTO) {
        log.info("用户下单：{}", serviceOrderDTO);
        serviceOrderService.save(serviceOrderDTO);
        return Result.success();
    }

    @GetMapping("/list")
    @ApiOperation("根据分类查询服务订单")
    public Result<List<ServiceOrderVO>> list(Long categoryId) {
        List<ServiceOrder> list = serviceOrderService.list(categoryId);
        return Result.success(list.stream()
                .map(order -> {
                    ServiceOrderVO vo = new ServiceOrderVO();
                    vo.setId(order.getId());
                    vo.setOrderNo(order.getOrderNo());
                    vo.setCategoryId(order.getCategoryId());
                    vo.setServiceFee(order.getServiceFee());
                    vo.setContactName(order.getContactName());
                    vo.setPhone(order.getPhone());
                    vo.setDormitoryAddress(order.getDormitoryAddress());
                    vo.setPickupLocation(order.getPickupLocation());
                    vo.setRemark(order.getRemark());
                    vo.setImage(order.getImage());
                    vo.setDescription(order.getDescription());
                    vo.setStatus(order.getStatus());
                    return vo;
                })
                .collect(java.util.stream.Collectors.toList()));
    }

    @GetMapping("/{id}")
    @ApiOperation("查询订单详情")
    public Result<ServiceOrderVO> getById(@PathVariable Long id) {
        ServiceOrderVO vo = serviceOrderService.getById(id);
        return Result.success(vo);
    }

    @PutMapping("/cancel/{id}")
    @ApiOperation("用户取消订单")
    public Result cancel(@PathVariable Long id, @RequestParam String cancelReason) {
        log.info("用户取消订单：id={}, reason={}", id, cancelReason);
        serviceOrderService.userCancelById(id, cancelReason);
        return Result.success();
    }

    @GetMapping("/historyOrders")
    @ApiOperation("历史订单查询")
    public Result<PageResult> historyOrders(
            @RequestParam(required = false) Integer status,
            @RequestParam int page,
            @RequestParam int pageSize) {
        Long userId = BaseContext.getCurrentId();
        log.info("查询历史订单：userId={}, status={}, page={}, pageSize={}", userId, status, page, pageSize);
        PageResult pageResult = serviceOrderService.pageQuery4User(userId, status, page, pageSize);
        return Result.success(pageResult);
    }
}
