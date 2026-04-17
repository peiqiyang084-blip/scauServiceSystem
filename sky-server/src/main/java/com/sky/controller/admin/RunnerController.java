package com.sky.controller.admin;

import com.sky.dto.RunnerAuditDTO;
import com.sky.dto.RunnerPageQueryDTO;
import com.sky.dto.RunnerStatusDTO;
import com.sky.entity.Runner;
import com.sky.result.PageResult;
import com.sky.result.Result;
import com.sky.service.RunnerService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

/**
 * 跑腿员管理接口（管理端）
 */
@RestController
@RequestMapping("/admin/runner")
@Api(tags = "跑腿员管理接口")
@Slf4j
public class RunnerController {

    @Autowired
    private RunnerService runnerService;

    /**
     * 分页查询跑腿员列表
     * @param queryDTO
     * @return
     */
    @GetMapping("/page")
    @ApiOperation("分页查询跑腿员")
    public Result<PageResult> page(RunnerPageQueryDTO queryDTO) {
        log.info("分页查询跑腿员：{}", queryDTO);
        PageResult pageResult = runnerService.page(queryDTO);
        return Result.success(pageResult);
    }

    /**
     * 审核跑腿员
     * @param auditDTO
     * @return
     */
    @PostMapping("/audit")
    @ApiOperation("审核跑腿员")
    public Result<String> audit(@RequestBody RunnerAuditDTO auditDTO) {
        log.info("审核跑腿员：{}", auditDTO);
        runnerService.audit(auditDTO);
        return Result.success("审核成功");
    }

    /**
     * 更新跑腿员状态
     * @param statusDTO
     * @return
     */
    @PutMapping("/status")
    @ApiOperation("更新跑腿员状态")
    public Result<String> updateStatus(@RequestBody RunnerStatusDTO statusDTO) {
        log.info("更新跑腿员状态：{}", statusDTO);
        runnerService.updateStatus(statusDTO);
        return Result.success("状态更新成功");
    }

    /**
     * 获取跑腿员详情
     * @param id
     * @return
     */
    @GetMapping("/{id}")
    @ApiOperation("获取跑腿员详情")
    public Result<Runner> getById(@PathVariable Long id) {
        log.info("获取跑腿员详情：{}", id);
        Runner runner = runnerService.getById(id);
        return Result.success(runner);
    }
}
