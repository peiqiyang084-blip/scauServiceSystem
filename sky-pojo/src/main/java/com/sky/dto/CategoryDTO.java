package com.sky.dto;

import lombok.Data;
import java.io.Serializable;

@Data
public class CategoryDTO implements Serializable {

    private Long id;

    // 类型: 1=快递代取 2=外卖代取 3=校园超市代购 4=小吃街代购
    private Integer type;

    // 分类名称
    private String name;

    // 排序
    private Integer sort;

    // 状态 0=禁用 1=启用
    private Integer status;
}
