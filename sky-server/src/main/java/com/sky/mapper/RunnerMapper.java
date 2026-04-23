package com.sky.mapper;

import com.github.pagehelper.Page;
import com.sky.dto.RunnerPageQueryDTO;
import com.sky.entity.Runner;
import com.sky.vo.RunnerReportVO;
import com.sky.vo.RunnerVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.math.BigDecimal;
import java.util.List;

/**
 * 跑腿员Mapper
 */
@Mapper
public interface RunnerMapper {

    /**
     * 插入跑腿员
     * @param runner
     */
    void insert(Runner runner);

    /**
     * 根据ID查询
     * @param id
     * @return
     */
    Runner getById(Long id);

    /**
     * 根据用户ID查询
     * @param userId
     * @return
     */
    Runner getByUserId(Long userId);

    /**
     * 根据学号查询
     * @param studentNo
     * @return
     */
    Runner getByStudentNo(String studentNo);

    /**
     * 分页查询
     * @param queryDTO
     * @return
     */
    Page<RunnerVO> pageQuery(RunnerPageQueryDTO queryDTO);

    /**
     * 更新跑腿员信息
     * @param runner
     */
    void update(Runner runner);

    /**
     * 更新审核状态
     * @param id
     * @param auditStatus
     * @param auditRemark
     */
    void updateAuditStatus(@Param("id") Long id,
                           @Param("auditStatus") Integer auditStatus,
                           @Param("auditRemark") String auditRemark);

    /**
     * 更新账号状态
     * @param id
     * @param status
     */
    void updateStatus(@Param("id") Long id, @Param("status") Integer status);

    /**
     * 更新可接单状态
     * @param id
     * @param isAvailable
     */
    void updateIsAvailable(@Param("id") Long id, @Param("isAvailable") Integer isAvailable);

    /**
     * 累计订单数+1
     * @param id
     */
    void incrementTotalOrders(@Param("id") Long id);


    /**
     * 更新余额
     * @param id
     * @param balance
     */
    void updateBalance(@Param("id") Long id, @Param("balance") BigDecimal balance);

    /**
     * 查询指定年份的最大编号
     * @param yearPrefix 年份前缀，如 "2026"
     * @return 最大编号，如 "20260001"
     */

    String getMaxNumberByYear(@Param("yearPrefix") String yearPrefix);


    List<RunnerReportVO> getRunnerPerformanceStats(
            @Param("begin") java.time.LocalDateTime begin,
            @Param("end") java.time.LocalDateTime end
    );

    /**
     * 查询可接单的跑腿员列表
     * @return 可用跑腿员列表
     */
    List<Runner> getAvailableRunners();

}


