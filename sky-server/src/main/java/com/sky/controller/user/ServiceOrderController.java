package com.sky.controller.user;

import com.sky.dto.ServiceOrderDTO;
import com.sky.entity.ServiceOrder;
import com.sky.result.Result;
import com.sky.service.ServiceOrderService;
import com.sky.vo.ServiceOrderVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 服务订单接口（用户端）
 */
@RestController("userServiceOrderController")
@RequestMapping("/user/serviceOrder")
@Api(tags = "用户端 - 服务订单接口")
@Slf4j
public class ServiceOrderController {

    @Autowired
    private ServiceOrderService serviceOrderService;

    /**
     * 用户下单
     * @param serviceOrderDTO
     * @return
     */
    @PostMapping
    @ApiOperation("用户下单")
    public Result save(@RequestBody ServiceOrderDTO serviceOrderDTO) {
        log.info("用户下单：{}", serviceOrderDTO);
        serviceOrderService.save(serviceOrderDTO);
        return Result.success();
    }

    /**
     * 根据分类查询订单
     * @param categoryId
     * @return
     */
    @GetMapping("/list")
    @ApiOperation("根据分类查询服务订单")
    public Result<List<ServiceOrderVO>> list(Long categoryId) {
        List<ServiceOrder> list = serviceOrderService.list(categoryId);
        //转换为 VO
        List<ServiceOrderVO> voList = list.stream()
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
                .collect(Collectors.toList());
        return Result.success(voList);
    }

    /**
     * 根据 id 查询订单详情
     * @param id
     * @return
     */
    @GetMapping("/{id}")
    @ApiOperation("查询订单详情")
    public Result<ServiceOrderVO> getById(@PathVariable Long id) {
        ServiceOrderVO vo = serviceOrderService.getById(id);
        return Result.success(vo);
    }
}
