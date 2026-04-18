package com.sky.service.impl;

import com.sky.mapper.ServiceOrderMapper;
import com.sky.mapper.UserMapper;
import com.sky.service.WorkspaceService;
import com.sky.vo.BusinessDataVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
public class WorkspaceServiceImpl implements WorkspaceService {

    @Autowired
    private ServiceOrderMapper serviceOrderMapper;

    @Autowired
    private UserMapper userMapper;

    @Override
    public BusinessDataVO getBusinessData(LocalDateTime begin, LocalDateTime end) {
        Map map = new HashMap();
        map.put("begin", begin);
        map.put("end", end);

        Integer totalOrderCount = serviceOrderMapper.countByMap(map);

        map.put("status", 2);
        Integer completedOrderCount = serviceOrderMapper.countByMap(map);

        Double turnover = serviceOrderMapper.sumServiceFeeByMap(map);
        turnover = turnover == null ? 0.0 : turnover;

        Double orderCompletionRate = 0.0;
        if (totalOrderCount != 0 && completedOrderCount != 0) {
            orderCompletionRate = completedOrderCount.doubleValue() / totalOrderCount;
        }

        Double unitPrice = 0.0;
        if (completedOrderCount != 0) {
            unitPrice = turnover / completedOrderCount;
        }

        Integer newUsers = userMapper.countByMap(map);

        return BusinessDataVO.builder()
                .turnover(turnover)
                .validOrderCount(completedOrderCount)
                .orderCompletionRate(orderCompletionRate)
                .unitPrice(unitPrice)
                .newUsers(newUsers)
                .build();
    }

}
