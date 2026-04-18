package com.sky.vo;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RunnerVO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private String name;

    private String studentNo;

    private String phone;

    private Integer auditStatus;

    private Integer status;

    private Integer isAvailable;

    private BigDecimal rating;

    private Integer orderCount;

    private LocalDateTime createTime;
}
