package com.sky.service.impl;


import com.sky.mapper.OrderMapper;
import com.sky.service.ReportService;
import com.sky.vo.TurnoverReportVO;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang.StringUtils;
import org.apache.poi.util.StringUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@Service
@Slf4j
public class ReportServiceImpl implements ReportService {


    @Autowired
    private OrderMapper orderMapper;
    /**
     * 统计一定时间内的营业额
     * @param begin
     * @param end
     * @return
     */

    public TurnoverReportVO getTurnoverStatistics(LocalDate begin, LocalDate end) {

        List<LocalDate> dateList = new ArrayList<>();//存放从 begin 到 end 的日期
        dateList.add(begin);
        while (!begin.equals(end)) {
            begin = begin.plusDays(1);
            dateList.add(begin);
        }

        //存放从 begin 到 end 的营业额
        List<Double> turnoverList = new ArrayList<>();
        for (LocalDate date : dateList) {
            LocalDateTime beginTime = LocalDateTime.of(date, LocalTime.MIN);//一天的开始时间
            LocalDateTime endTime = LocalDateTime.of(date, LocalTime.MAX);//一天的结束时间

            //查询 date 日期的营业额
            Map map = new HashMap();
            map.put("begin", beginTime);
            map.put("end", endTime);
            map.put("status", 5);
            Double turnover = orderMapper.sumByMap(map);
            turnover = turnover == null ? 0.0 : turnover;
            turnoverList.add(turnover);
        }

        log.info("日期列表：{}", dateList);
        log.info("营业额列表：{}", turnoverList);

        //封装结果 - 使用 String.join 替代 StringUtils.join，确保格式正确
        String dateStr = String.join(",", dateList.stream().map(d -> d.toString()).toArray(String[]::new));
        String turnoverStr = String.join(",", turnoverList.stream().map(d -> String.valueOf(d)).toArray(String[]::new));
        
        log.info("格式化后的日期字符串：{}", dateStr);
        log.info("格式化后的营业额字符串：{}", turnoverStr);

        //封装结果
        return TurnoverReportVO.builder()
                .dateList(dateStr)
                .turnoverList(turnoverStr)
                .build();
    }
}
