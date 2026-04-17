package com.sky.dto;

import lombok.Data;

/**
 * 跑腿员分页查询DTO
 */
@Data
public class RunnerPageQueryDTO {

    //姓名（模糊搜索）
    private String name;

    //审核状态
    private Integer auditStatus;

    //页码
    private Integer page;

    //每页条数
    private Integer pageSize;
}
