package com.sky.controller.admin;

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

@RestController
@RequestMapping("/admin/serviceOrder")
@Api(tags = "服务订单管理接口")
@Slf4j
public class ServiceOrderController {

    @Autowired
    private ServiceOrderService serviceOrderService;

    @PostMapping
    @ApiOperation("新增服务订单")
    public Result save(@RequestBody ServiceOrderDTO serviceOrderDTO) {
        log.info("新增服务订单：{}", serviceOrderDTO);
        serviceOrderService.save(serviceOrderDTO);
        return Result.success();
    }

    @GetMapping("/page")
    @ApiOperation("分页查询服务订单")
    public Result<PageResult> page(ServiceOrderDTO serviceOrderDTO) {
        log.info("分页查询服务订单：{}", serviceOrderDTO);
        PageResult pageResult = serviceOrderService.pageQuery(serviceOrderDTO);
        return Result.success(pageResult);
    }

    @DeleteMapping
    @ApiOperation("批量删除服务订单")
    public Result delete(@RequestParam List<Long> ids) {
        log.info("批量删除服务订单：{}", ids);
        serviceOrderService.deleteBatch(ids);
        return Result.success();
    }

    @GetMapping("/{id}")
    @ApiOperation("根据 id 查询服务订单")
    public Result<ServiceOrderVO> getById(@PathVariable Long id) {
        log.info("根据 id 查询服务订单：{}", id);
        ServiceOrderVO vo = serviceOrderService.getById(id);
        return Result.success(vo);
    }

    @PutMapping
    @ApiOperation("修改服务订单")
    public Result update(@RequestBody ServiceOrderDTO serviceOrderDTO) {
        log.info("修改服务订单：{}", serviceOrderDTO);
        serviceOrderService.update(serviceOrderDTO);
        return Result.success();
    }

    @PostMapping("/status/{status}")
    @ApiOperation("设置订单状态")
    public Result updateStatus(@PathVariable Integer status, Long id) {
        log.info("设置订单状态：{},{}", status, id);
        serviceOrderService.updateStatus(status, id);
        return Result.success();
    }

    @GetMapping("/list")
    @ApiOperation("根据分类查询服务订单")
    public Result<List<ServiceOrder>> list(Long categoryId) {
        List<ServiceOrder> list = serviceOrderService.list(categoryId);
        return Result.success(list);
    }

    @PutMapping("/confirm/{id}")
    @ApiOperation("跑腿员接单")
    public Result confirm(@PathVariable Long id, @RequestParam Long runnerId) {
        log.info("跑腿员接单：orderId={}, runnerId={}", id, runnerId);
        serviceOrderService.confirmOrder(id, runnerId);
        return Result.success();
    }

    @PutMapping("/complete/{id}")
    @ApiOperation("完成订单")
    public Result complete(@PathVariable Long id) {
        log.info("完成订单：orderId={}", id);
        serviceOrderService.completeOrder(id);
        return Result.success();
    }
}
