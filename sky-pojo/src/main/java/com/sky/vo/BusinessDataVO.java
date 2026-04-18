package com.sky.vo;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BusinessDataVO implements Serializable {

    private static final long serialVersionUID = 1L;

    // 营业额
    private Double turnover;

    // 有效订单数（已完成订单）
    private Integer validOrderCount;

    // 订单完成率
    private Double orderCompletionRate;

    // 平均客单价
    private Double unitPrice;

    // 新增用户数
    private Integer newUsers;
}

