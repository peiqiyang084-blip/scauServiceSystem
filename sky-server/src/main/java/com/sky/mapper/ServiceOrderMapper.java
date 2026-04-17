package com.sky.mapper;

import com.github.pagehelper.Page;
import com.sky.annotation.AutoFill;
import com.sky.dto.ServiceOrderDTO;
import com.sky.entity.ServiceOrder;
import com.sky.enumeration.OperationType;
import com.sky.vo.ServiceOrderVO;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 服务订单 Mapper
 */
@Mapper
public interface ServiceOrderMapper {

    /**
     * 新增服务订单
     * @param serviceOrder
     */
    @AutoFill(OperationType.INSERT)
    void insert(ServiceOrder serviceOrder);

    /**
     * 分页查询
     * @param serviceOrderDTO
     * @return
     */
    Page<ServiceOrderVO> pageQuery(ServiceOrderDTO serviceOrderDTO);

    /**
     * 根据 id 删除
     * @param id
     */
    @Delete("delete from `service_order` where id = #{id}")
    void deleteById(Long id);

    @Select("select * from `service_order` where id = #{id}")
    ServiceOrder getById(Long id);

    /**
     * 修改服务订单
     * @param serviceOrder
     */
    @AutoFill(OperationType.UPDATE)
    void update(ServiceOrder serviceOrder);

    /**
     * 根据分类 id 查询服务订单
     * @param categoryId
     * @return
     */
    List<ServiceOrder> list(Long categoryId);

    /**
     * 根据状态查询订单
     * @param status
     * @return
     */
    List<ServiceOrder> listByStatus(Integer status);
}
