package com.sky.vo;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RunnerReportVO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long runnerId;

    private String runnerName;

    private String studentNo;

    private Integer totalOrders;

    private Integer completedOrders;

    private BigDecimal totalIncome;

    private BigDecimal averageRating;

    private Double completionRate;
}
