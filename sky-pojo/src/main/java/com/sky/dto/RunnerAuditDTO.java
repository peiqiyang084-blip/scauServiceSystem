 package com.sky.dto;

import lombok.Data;

/**
 * 跑腿员审核DTO
 */
@Data
public class RunnerAuditDTO {

    //跑腿员ID
    private Long id;

    //审核结果 1=通过 2=拒绝
    private Integer auditStatus;

    //审核备注
    private String remark;
}
