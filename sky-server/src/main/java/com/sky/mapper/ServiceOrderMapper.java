package com.sky.mapper;

import com.github.pagehelper.Page;
import com.sky.annotation.AutoFill;
import com.sky.dto.GoodsSalesDTO;
import com.sky.dto.ServiceOrderDTO;
import com.sky.entity.ServiceOrder;
import com.sky.enumeration.OperationType;
import com.sky.vo.ServiceOrderVO;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface ServiceOrderMapper {

    @AutoFill(OperationType.INSERT)
    void insert(ServiceOrder serviceOrder);

    Page<ServiceOrderVO> pageQuery(ServiceOrderDTO serviceOrderDTO);

    @Delete("delete from `service_order` where id = #{id}")
    void deleteById(Long id);

    @Select("select * from `service_order` where id = #{id}")
    ServiceOrder getById(Long id);

    @AutoFill(OperationType.UPDATE)
    void update(ServiceOrder serviceOrder);

    List<ServiceOrder> list(Long categoryId);

    List<ServiceOrder> listByStatus(Integer status);

    Integer countByMap(Map map);

    Double sumServiceFeeByMap(Map map);

    List<GoodsSalesDTO> getServiceCategoryTop10(LocalDateTime begin, LocalDateTime end);

    /**
     * 用户端分页查询订单
     * @param userId
     * @param status
     * @return
     */
    Page<ServiceOrderVO> pageQuery4User(Long userId, Integer status);
}
