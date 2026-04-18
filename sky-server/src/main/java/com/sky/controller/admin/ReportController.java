package com.sky.controller.admin;

import com.sky.result.Result;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin/report")
@Api(tags = "数据统计接口")
@Slf4j
public class ReportController {

    @GetMapping("/turnoverStatistics")
    @ApiOperation("营业额统计")
    public Result<Map<String, Object>> turnoverStatistics(@RequestParam String begin, @RequestParam String end) {
        log.info("营业额统计：begin={}, end={}", begin, end);

        // 返回空数据，因为跑腿服务没有营业额统计
        Map<String, Object> result = new HashMap<>();
        result.put("turnoverList", new ArrayList<>());
        result.put("totalTurnover", 0.0);

        return Result.success(result);
    }

    @GetMapping("/userStatistics")
    @ApiOperation("用户统计")
    public Result<Map<String, Object>> userStatistics(@RequestParam String begin, @RequestParam String end) {
        log.info("用户统计：begin={}, end={}", begin, end);

        Map<String, Object> result = new HashMap<>();
        result.put("userList", new ArrayList<>());
        result.put("totalUser", 0);

        return Result.success(result);
    }

    @GetMapping("/ordersStatistics")
    @ApiOperation("订单统计")
    public Result<Map<String, Object>> ordersStatistics(@RequestParam String begin, @RequestParam String end) {
        log.info("订单统计：begin={}, end={}", begin, end);

        Map<String, Object> result = new HashMap<>();
        result.put("orderCountList", new ArrayList<>());
        result.put("validOrderCountList", new ArrayList<>());
        result.put("totalOrderCount", 0);
        result.put("validOrderCount", 0);

        return Result.success(result);
    }

    @GetMapping("/top10")
    @ApiOperation("销量排名")
    public Result<List<Map<String, Object>>> top10(@RequestParam String begin, @RequestParam String end) {
        log.info("销量排名：begin={}, end={}", begin, end);

        return Result.success(new ArrayList<>());
    }
}
