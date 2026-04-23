package com.sky.service;


import com.sky.dto.RunnerAuditDTO;
import com.sky.dto.RunnerCreateDTO;
import com.sky.dto.RunnerPageQueryDTO;
import com.sky.dto.RunnerStatusDTO;
import com.sky.entity.Runner;
import com.sky.result.PageResult;
import org.springframework.web.multipart.MultipartFile;

/**
 * 跑腿员服务接口
 */
public interface RunnerService {

    /**
     * 分页查询跑腿员
     * @param queryDTO
     * @return
     */
    PageResult page(RunnerPageQueryDTO queryDTO);

    /**
     * 审核跑腿员
     * @param auditDTO
     */
    void audit(RunnerAuditDTO auditDTO);

    /**
     * 更新跑腿员状态
     * @param statusDTO
     */
    void updateStatus(RunnerStatusDTO statusDTO);

    /**
     * 根据ID获取跑腿员信息
     * @param id
     * @return
     */
    Runner getById(Long id);

    /**
     * 生成下一个编号
     * @param year 年份
     * @return 下一个编号
     */
    String generateNextNumber(Integer year);

    /**
     * 创建跑腿员
     * @param createDTO
     * @param photo 学生证照片
     * @return
     */
    Runner create(RunnerCreateDTO createDTO, MultipartFile photo);

    /**
     * 获取可接单的跑腿员列表
     * @return 可用跑腿员列表
     */
    java.util.List<Runner> getAvailableRunners();
}

