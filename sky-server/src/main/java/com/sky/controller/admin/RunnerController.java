package com.sky.controller.admin;

import com.sky.constant.MessageConstant;
import com.sky.dto.RunnerAuditDTO;
import com.sky.dto.RunnerCreateDTO;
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
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/admin/runner")
@Api(tags = "跑腿员管理接口")
@Slf4j
public class RunnerController {

    @Autowired
    private RunnerService runnerService;

    @GetMapping("/page")
    @ApiOperation("分页查询跑腿员")
    public Result<PageResult> page(RunnerPageQueryDTO queryDTO) {
        log.info("分页查询跑腿员：{}", queryDTO);
        PageResult pageResult = runnerService.page(queryDTO);
        return Result.success(pageResult);
    }

    @PostMapping("/audit")
    @ApiOperation("审核跑腿员")
    public Result<String> audit(@RequestBody RunnerAuditDTO auditDTO) {
        log.info("审核跑腿员：{}", auditDTO);
        runnerService.audit(auditDTO);
        return Result.success("审核成功");
    }

    @PutMapping("/status")
    @ApiOperation("更新跑腿员状态")
    public Result<String> updateStatus(@RequestBody RunnerStatusDTO statusDTO) {
        log.info("更新跑腿员状态：{}", statusDTO);
        if (statusDTO.getId() == null) {
            log.error("跑腿员ID不能为空");
            return Result.error("跑腿员ID不能为空");
        }
        runnerService.updateStatus(statusDTO);
        return Result.success("状态更新成功");
    }

    @GetMapping("/{id}")
    @ApiOperation("获取跑腿员详情")
    public Result<Runner> getById(@PathVariable Long id) {
        log.info("获取跑腿员详情：{}", id);
        Runner runner = runnerService.getById(id);
        return Result.success(runner);
    }

    @GetMapping("/next-number")
    @ApiOperation("生成下一个跑腿员编号")
    public Result<Map<String, String>> getNextNumber(@RequestParam Integer year) {
        log.info("生成下一个跑腿员编号，年份：{}", year);
        String number = runnerService.generateNextNumber(year);
        Map<String, String> result = new HashMap<>();
        result.put("number", number);
        return Result.success(result);
    }

    // ... existing code ...

    @PostMapping
    @ApiOperation("创建跑腿员")
    public Result<Runner> create(@RequestParam String number,
                                 @RequestParam String name,
                                 @RequestParam String idCard,
                                 @RequestParam String phone,
                                 @RequestParam(required = false) MultipartFile photo) {
        log.info("========== 创建跑腿员请求 ==========");
        log.info("参数：number={}, name={}, idCard={}, phone={}", number, name, idCard, phone);

        if (photo == null) {
            log.error("❌ 错误：photo 参数为 null");
            log.error("可能原因：");
            log.error("1. 前端没有传递 photo 字段");
            log.error("2. 字段名不匹配（前端传的是 'photo' 吗？）");
            log.error("3. Content-Type 不是 multipart/form-data");
            return Result.error(MessageConstant.PHOTO_REQUIRED);
        }

        log.info("✅ 接收到文件：");
        log.info("  - 文件名: {}", photo.getOriginalFilename());
        log.info("  - 文件大小: {} bytes ({} KB)", photo.getSize(), photo.getSize() / 1024);
        log.info("  - 文件类型: {}", photo.getContentType());
        log.info("  - 是否为空: {}", photo.isEmpty());
        log.info("====================================");

        if (photo.getSize() == 0) {
            log.error("❌ 错误：文件大小为 0");
            return Result.error(MessageConstant.PHOTO_REQUIRED);
        }

        RunnerCreateDTO createDTO = new RunnerCreateDTO();
        createDTO.setNumber(number);
        createDTO.setName(name);
        createDTO.setIdCard(idCard);
        createDTO.setPhone(phone);

        try {
            Runner runner = runnerService.create(createDTO, photo);
            log.info("✅ 跑腿员创建成功，ID: {}", runner.getId());
            return Result.success(runner);
        } catch (Exception e) {
            log.error("❌ 创建跑腿员失败", e);
            throw e;
        }
    }

    @GetMapping("/available")
    @ApiOperation("获取可接单的跑腿员列表")
    public Result<java.util.List<Runner>> getAvailableRunners() {
        log.info("获取可接单的跑腿员列表");
        java.util.List<Runner> runners = runnerService.getAvailableRunners();
        return Result.success(runners);
    }
}

